# Shwe Bay Din - Astrology App

A React Native astrology application built with Expo, featuring user authentication, horoscope readings, and personalized astrological insights.

## Features

- **User Authentication**: Login, registration, and OTP verification
- **Redux State Management**: Centralized state management with Redux Toolkit
- **Persistent Storage**: User session persistence with Redux Persist
- **Daily Horoscope**: Zodiac sign-based horoscope readings
- **User Profile**: Personal information and account management
- **Responsive Design**: Dark theme with golden accents

## Tech Stack

- **React Native** with Expo
- **TypeScript** for type safety
- **Redux Toolkit** for state management
- **Redux Persist** for data persistence
- **Expo Router** for navigation
- **AsyncStorage** for local storage

## API Endpoints

The app integrates with the following API endpoints:

### Authentication
- **Login**: `POST https://baydin.pnpmyanmar.com/api/login`
- **Register**: `POST https://baydin.pnpmyanmar.com/api/register`
- **Send OTP**: `POST https://baydin.pnpmyanmar.com/api/send-otp`
- **Verify OTP**: `POST https://baydin.pnpmyanmar.com/api/verify-otp`

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shwe-bay-din
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on specific platform**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## Project Structure

```
├── app/
│   ├── (tabs)/           # Main app tabs
│   │   ├── index.tsx     # Home screen
│   │   ├── horoscope.tsx # Horoscope screen
│   │   └── profile.tsx   # Profile screen
│   ├── auth/             # Authentication screens
│   │   ├── login.tsx     # Login screen
│   │   ├── register.tsx  # Registration screen
│   │   └── otp-verification.tsx # OTP verification
│   └── _layout.tsx       # Root layout with Redux Provider
├── components/           # Reusable components
├── hooks/               # Custom hooks
├── store/               # Redux store and slices
│   ├── index.ts         # Store configuration
│   └── slices/
│       └── authSlice.ts # Authentication slice
└── constants/           # App constants
```

## Key Components

### Authentication Flow
1. **Login Screen**: Phone number and password authentication
2. **Registration Screen**: User registration with OTP verification
3. **OTP Verification**: SMS-based verification system

### Main Features
1. **Home Screen**: Dashboard with daily highlights and quick actions
2. **Horoscope Screen**: Zodiac sign selection and daily readings
3. **Profile Screen**: User information and account settings

## State Management

The app uses Redux Toolkit for state management with the following slices:

- **authSlice**: Handles user authentication, login, registration, and OTP verification

## Styling

The app features a dark theme with:
- Primary background: `#1a1a2e`
- Secondary background: `#16213e`
- Accent color: `#ffd700` (Golden)
- Text colors: White and light gray variants

## Development

### Adding New Features
1. Create new screens in the appropriate directory
2. Add Redux slices for new state management needs
3. Update navigation in `_layout.tsx` files
4. Follow the existing styling patterns

### API Integration
All API calls are handled through Redux Toolkit's `createAsyncThunk` for consistent error handling and loading states.

## Testing

Run the app on different platforms to ensure compatibility:
- iOS Simulator
- Android Emulator
- Web browser

## Deployment

The app can be deployed using Expo's build service:

```bash
# Build for production
expo build:android
expo build:ios
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.# react_native
