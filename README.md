# Joypad_App_Repo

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
   1.1: Register new account
   1.2: OTP code confirm via email

2. Login
   2.1: Login
   2.2: Forgot password

3. User Profile
   3.1 Users can view and edit profile information (username, email, password).
   3.2 Users can manage a games wishlist (add, view, remove).
   3.3 Users can follow and unfollow other players or developers.

4. Games List
   4.1 Users can browse a games library powered by the RAWG API.
   4.2 Users can filter and sort games by genre, platform, release date, and rating.
   4.3 Users can toggle between grid and list views.

5. Game Details
   5.1 Users can view detailed information for a game.
   5.2 Users can view media such as trailers, covers, and screenshots.
   5.3 Users can add a game to their wishlist or rate/review it.

6. Game discussion
   6.1 Users can create a new discussion topic
   6.2 Users can answer to a discussion topic
   6.3 Users can up or down vote an answer
   6.4 Users can order by category
   6.5 Users can search a topic

7. Notifications
   7.1 Users can give permission for notification
   7.2 Users can set preferences for receiving notifications for whishlist, games in discount, etc
   7.3 Users can touch the notification to open the app in the notification game

8. Game Comments and rating
   8.1 Users can create a comment and star rate (in a 1 to 5 scale) a game
   8.2 Users can edit uploaded comment
   8.3 Users can erase uploaded comment

## Code Rules

- ALL the colors should be from the @/constants/Colors.ts. NO HARDCODED COLORS. Use useColors() hook to automatically get the needed colors depending on the current theme.
