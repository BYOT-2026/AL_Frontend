"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PARTY_COUNTRIES,
  PARTY_COUNTRY_INDIA,
  PARTY_COUNTRY_OTHER,
} from "@/lib/geo/india";

export type PartyCountrySelectProps = {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
};

export function PartyCountrySelect({
  id,
  value,
  onValueChange,
  placeholder = "Select country",
}: PartyCountrySelectProps) {
  return (
    <Select
      value={value || null}
      onValueChange={(next) => onValueChange(next ?? "")}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={placeholder}>
          {value === PARTY_COUNTRY_INDIA
            ? PARTY_COUNTRY_INDIA
            : value === PARTY_COUNTRY_OTHER
              ? PARTY_COUNTRY_OTHER
              : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" side="bottom" sideOffset={4}>
        <SelectGroup>
          {PARTY_COUNTRIES.map((country) => (
            <SelectItem key={country} value={country}>
              {country}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}