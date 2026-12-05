
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}


const getInitialState = (): AuthState => {
  try {
    const savedAuth = sessionStorage.getItem("auth");

    if (savedAuth) {
      const parsedAuth: AuthState = JSON.parse(savedAuth);

      if (
        parsedAuth.user &&
        parsedAuth.token &&
        parsedAuth.isAuthenticated
      ) {
        return parsedAuth;
      }
    }
  } catch (error) {
    console.error("Unable to restore authentication:", error);
  }

  return {
    user: null,
    token: null,
    isAuthenticated: false,
  };
};

const initialState = getInitialState();


const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
  setCredentials: (state, action: PayloadAction<AuthPayload>) => {
  state.user = action.payload.user;
  state.token = action.payload.token;
  state.isAuthenticated = true;

  sessionStorage.setItem("auth", JSON.stringify(state));
},

   logout: (state) => {
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;

  sessionStorage.removeItem("auth");
},
  },
});

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;
