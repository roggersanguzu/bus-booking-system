import { SearchBar } from "@/components/common/SearchBar";
import { ugandaDate } from "@/lib/date";
export function JourneySearchForm() { return <SearchBar initialFrom="Kampala" initialTo="Arua" initialDate={ugandaDate(1)} minDate={ugandaDate()}/>; }
