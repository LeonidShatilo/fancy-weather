# fancy-weather

[![TASK](https://img.shields.io/badge/-TASK-green?style=flat)](https://github.com/rolling-scopes-school/tasks/blob/master/tasks/stage-0/fancy-weather.md)
[![Netlify Status](https://api.netlify.com/api/v1/badges/4c519c57-9b27-4a7a-904e-e89b25167958/deploy-status)](https://app.netlify.com/projects/leonidshatilo-fancy-weather/deploys)
[![View App](https://img.shields.io/badge/View%20App-3498DB?style=flat&logo=netlify)](https://leonidshatilo-fancy-weather.netlify.app)

## 📋 Description

A weather forecast app. When the application is opened, all data on the page corresponds to the user's current city. The search is performed by city or ZIP code. The background image changes when the content is updated or when the background refresh button is clicked.

Additional features have been implemented: map language translation, detection of the user's precise location, and voice search.

## 🚀 Running Locally

Use Node.js 24.22.1 as pinned in `.nvmrc`. Corepack selects the Yarn version pinned in `package.json`.

To run the project locally with Netlify Functions, follow these steps:

1.  **Install dependencies**

    ```sh
    yarn install
    ```

2.  **Set up environment variables**
    To create `.env` from the template on first setup, run this command from the project root.

    ```sh
    cp .env.example .env
    ```

    Fill in `.env` with the API keys and tokens below.

    | Variable                 | Where to get it                                                                                |
    | ------------------------ | ---------------------------------------------------------------------------------------------- |
    | `IPINFO_API_KEY`         | API token from the [IPinfo dashboard](https://ipinfo.io/dashboard/token).                      |
    | `MAPBOX_ACCESS_TOKEN`   | Public token (`pk`) from [Mapbox Access Tokens](https://account.mapbox.com/access-tokens/).  |
    | `OPENCAGEDATA_API_KEY`   | Key from the Geocoding tab in your [OpenCage account](https://opencagedata.com/users/sign_up). |
    | `OPENWEATHERMAP_API_KEY` | Key from [OpenWeather API Keys](https://home.openweathermap.org/api_keys).                     |
    | `UNSPLASH_API_KEY`       | Access Key from an app in [Unsplash Applications](https://unsplash.com/oauth/applications).    |

    Set `MAPBOX_ACCESS_TOKEN` with the Builds scope on Netlify. Webpack includes this public token in the browser bundle at build time. If the value is empty, the forecast and search still work and the map stays blank.

3.  **Start the development server**
    This command will start the Webpack dev server and the local Netlify environment for serverless functions.

    ```sh
    yarn netlify
    ```

    Open [http://localhost:8888](http://localhost:8888). The command skips the Deno-based Edge Functions runtime because this project uses Netlify Functions on Node.js.
