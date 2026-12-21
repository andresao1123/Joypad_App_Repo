# Joypad
Social gaming app to discover games, rate them and join discussions.
Built by a team of three.

## Tech stack
React Native (Expo), TypeScript, Node.js, Express, MySQL (Sequelize),
Socket.IO, RAWG API

## My contribution
- I built the backend API (joypad_api): business logic, REST endpoints and
data access with TypeScript, Node.js, Express, Sequelize and MySQL.

## Run locally

### Backend (joypad_api)
1. `cd joypad_api && npm install`
2. Copy `.env.example` to `.env` and fill in the values.
3. Set `[MODE_VARIABLE]=dev` to run against the local API.
4. `npm run dev`

### App (joypad_app)
1. `cd joypad_app && npm install`
2. Copy `.env.example` to `.env` and fill in the values.
3. Set `EXPO_PUBLIC_MODE=dev` so the app uses the local API.
4. Set  `NODE_ENV=dev`  in joypad_api to use local url
5. `npx expo start`

Both `.env` files must use `dev` mode to test the app against the local API.

## Demo
- [Sign up and login](https://youtube.com/shorts/Cb8i6baITDo)
- [Browsing and rating games](https://youtube.com/shorts/9amqhUNySwE)
- [Discussion threads](https://youtube.com/shorts/LUZxJq3Idxg)
- [Notifications](https://youtube.com/shorts/of4u0vG1mu4)


