import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Search, Sparkles } from 'lucide-react';
import { FRENCH_CITIES, FrenchCityOption } from '../lib/frenchCities.ts';

interface CityAutocompleteInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    inputClassName?: string;
    iconClassName?: string;
}

const normalizeText = (value: string) =>
    value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const computeScore = (city: FrenchCityOption, query: string) => {
    const normalizedQuery = normalizeText(query);
    const cityName = normalizeText(city.name);
    const cityWithCode = normalizeText(`${city.name} ${city.postalCode}`);
    const cityWithRegion = normalizeText(`${city.name} ${city.region}`);

    if (!normalizedQuery) return 0;

    if (cityName === normalizedQuery) return 1000;
    if (cityName.startsWith(normalizedQuery)) return 900;
    if (cityWithCode.startsWith(normalizedQuery)) return 800;
    if (cityWithRegion.startsWith(normalizedQuery)) return 700;
    if (cityName.includes(normalizedQuery)) return 500;
    if (cityWithCode.includes(normalizedQuery)) return 400;
    if (cityWithRegion.includes(normalizedQuery)) return 350;

    return 0;
};

const getCitySuggestions = (rawInput: string): FrenchCityOption[] => {
    const query = normalizeText(rawInput);

    if (!query) {
        return FRENCH_CITIES.slice(0, 8);
    }

    return FRENCH_CITIES
        .map((city) => ({
            ...city,
            score: computeScore(city, query),
        }))
        .filter((city) => city.score > 0)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
        .slice(0, 8)
        .map(({ score, ...city }) => city);
};

export const CityAutocompleteInput: React.FC<CityAutocompleteInputProps> = ({
    value,
    onChange,
    placeholder = 'Ville',
    className = '',
    inputClassName = '',
    iconClassName = 'w-4 h-4 text-slate-400',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const suggestions = useMemo(() => getCitySuggestions(value), [value]);

    useEffect(() => {
        setHighlightedIndex(0);
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (cityName: string) => {
        onChange(cityName);
        setIsOpen(false);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen || suggestions.length === 0) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        }

        if (event.key === 'Enter' && suggestions[highlightedIndex]) {
            event.preventDefault();
            handleSelect(suggestions[highlightedIndex].name);
        }

        if (event.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div className="relative">
                <MapPin className={`${iconClassName} absolute left-3.5 top-3`} />
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    aria-label="Ville"
                    autoComplete="off"
                    spellCheck={false}
                    className={`w-full pl-9 pr-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClassName}`}
                />
            </div>

            {isOpen && suggestions.length > 0 && (
                <div className="absolute z-50 mt-2 w-full rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/80 overflow-hidden backdrop-blur-sm">
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        Villes françaises suggérées
                    </div>

                    {suggestions.map((city, index) => (
                        <button
                            key={`${city.name}-${city.postalCode}`}
                            type="button"
                            onClick={() => handleSelect(city.name)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 transition border-b border-slate-100 last:border-b-0 ${index === highlightedIndex ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-800'
                                }`}
                        >
                            <span className="flex items-center gap-2 min-w-0">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">
                                    {city.postalCode.slice(0, 2)}
                                </span>
                                <span className="text-xs font-semibold truncate">{city.name}</span>
                            </span>

                            <span className="text-[10px] text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                                <Search className="w-3 h-3" />
                                {city.postalCode} • {city.region}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
