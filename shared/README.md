# Shared code

Used by the website (`../website/`), the AiLove Command Center (`../ailovecommandcenter/`) and the
AiLove System (`../ailovesystem/`), imported as
`@shared/…`. Nothing here imports from the website or the dashboard.

| Folder                 | What's in it                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `domain/entities/`     | The shapes of the data: tour package, private tour rate, offer, destination, review. |
| `domain/repositories/` | What each list of data must offer (`getAll()`), whatever it's stored in.             |
| `data/content/`        | The built-in lists of packages, private tour prices, offers and destinations.        |
| `data/supabase/`       | Reading those lists from Supabase, and its settings and error messages.              |
| `components/ui/`       | Buttons, form fields, the pop-up window, star ratings and other building blocks.     |
| `components/states/`   | The loading, error ("Try again") and empty messages.                                 |
| `hooks/`               | Small shared behaviours (scroll lock, reduced motion).                               |
| `lib/`                 | Helpers: image paths, peso formatting, class names.                                  |
| `styles/index.css`     | Colours, fonts and animations for both.                                              |
| `types/`               | Loading states and the environment settings.                                         |
