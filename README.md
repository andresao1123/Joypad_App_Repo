# Joypad_App_Repo

Group Identity: S1G1
FOL Group Id: 01

## Project Overview

Project Name: Joypad
Project Description: - The app will be a gaming hub where players browse a vast library, discover new hidden gems, gather in dedicated communities to share feedback about the game, discuss strategies or just casually connect with friends. All free and purely social.

Group Members:

1. Huynh Chau Hai Trieu - 1257137
2. Andres Felipe Sanchez Perez - 1267907
3. Vlad Banari - 1273182

## Data Source

- Type: 3rd-Party API — RAWG (Difficulty: Medium)

  - API Docs: [RAWG API Documentation](https://rawg.io/apidocs)
  - Base URL: `https://api.rawg.io/api`
  - Environment: `EXPO_PUBLIC_RAWG_KEY` (required for requests)

- Type: Multi-user input — accounts, profiles, discussions, reviews (Difficulty: Hard)
  - Requires a remote database and unique user identification (registration)
  - Planned remote database (TBD)

## Features (User Perspective)

1. Registration

   - Register new account
   - OTP code confirm via email

2. Login

   - Login
   - Forgot password

3. User Profile

   - Users can view and edit profile information (username, email, password)
   - Users can manage a games wishlist (add, view, remove)
   - Users can follow and unfollow other players or developers

4. Games List

   - Users can browse a games library powered by the RAWG API
   - Users can filter and sort games by genre, platform, release date, and rating
   - Users can toggle between grid and list views

5. Game Details

   - Users can view detailed information for a game
   - Users can view media such as trailers, covers, and screenshots
   - Users can add a game to their wishlist or rate/review it

6. Game discussion

   - Users can create a new discussion topic
   - Users can answer to a discussion topic
   - Users can up or down vote an answer
   - Users can order by category
   - Users can search a topic

7. Notifications

   - Users can give permission for notification
   - Users can set preferences for receiving notifications for wishlist, games in discount, etc
   - Users can touch the notification to open the app in the notification game

8. Game Comments and rating
   - Users can create a comment and star rate (in a 1 to 5 scale) a game
   - Users can edit uploaded comment
   - Users can erase uploaded comment

## Code Rules

- All the colors should be from the @/constants/Colors.ts. NO HARDCODED COLORS. Use useColors() hook to automatically get the needed colors depending on the current theme.
- All API logic should be located in @/hooks/api. Break down the features into small hooks
