import { configureStore } from "@reduxjs/toolkit";
import designReducer from "./slices/designSlice";

export const store = configureStore({
  reducer: {
    design: designReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
