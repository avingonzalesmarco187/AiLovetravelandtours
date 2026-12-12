import { useNavigate } from "react-router";
import { SMALL_BUTTON } from "./styles";

/*
  Goes back to the previous page, such as the calendar or the bookings list the user came from.
  When the page was opened directly (a bookmark or a new tab) there is nothing to go back to, so it
  opens the fallback page instead.
*/
export function BackButton({ fallback, label = "Back" }: { fallback: string; label?: string }) {
  const navigate = useNavigate();
  const goBack = () => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (index > 0) void navigate(-1);
    else void navigate(fallback);
  };
  return (
    <button type="button" onClick={goBack} className={`${SMALL_BUTTON} mb-3 print:hidden`}>
      ← {label}
    </button>
  );
}
