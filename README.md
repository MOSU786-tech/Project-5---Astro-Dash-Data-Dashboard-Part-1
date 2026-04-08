# Web Development Project 5 - AstroDash (Data Dashboard Part 1)

Submitted by: Your Name Here

This web app: A React + Vite data dashboard that tells a quick story about New York moon and weather trends over the upcoming forecast window. Users can scan summary cards, search the dataset, and filter by moon phase category.

Time spent: 6 hours spent in total

## Required Features

The following **required** functionality is completed:

- [x] The site has a dashboard displaying a list of data fetched using an API call.
- [x] The dashboard displays at least 10 unique items, one per row.
- [x] The dashboard includes at least two features in each row.
- [x] `useEffect` React hook and async/await are used.
- [x] The app includes at least three summary statistics about the data.
- [x] A search bar allows the user to search for an item in the fetched data.
- [x] The search bar correctly filters items and updates dynamically while typing.
- [x] An additional filter restricts displayed items by a different attribute than search.
- [x] The additional filter updates the dashboard list dynamically.

## Stretch Features

The following **stretch** features are implemented:

- [x] Multiple filters can be applied simultaneously.
- [x] Filters use different input types (text input + dropdown).

## API Used

- Weatherbit Forecast API
- Endpoint includes daily temperature highs/lows plus sunrise/sunset for selected U.S. cities.

## Local Setup

- Create a local environment file named `.env.local` in the project root.
- Add: `VITE_WEATHERBIT_API_KEY=your_weatherbit_key_here`
- Restart `npm run dev` after changing env values.

## Video Walkthrough

Here is a walkthrough of implemented user stories:

![Walkthrough](./Week-5-projec-4%20walkthrough.gif)

GIFs animate automatically when the README is viewed in GitHub or VS Code preview.

## Notes

- The moon phase value from the API is mapped to readable labels (New Moon, Full Moon, Waxing, Waning, etc.).
- Summary cards update based on the currently filtered dataset.

## License

Copyright 2026 Your Name

Licensed under the Apache License, Version 2.0.
