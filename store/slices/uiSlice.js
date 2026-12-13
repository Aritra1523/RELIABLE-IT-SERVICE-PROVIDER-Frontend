import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sidebarOpen: false,
  unreadNotifications: 0,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action) {
      state.sidebarOpen = action.payload;
    },
    setUnreadNotifications(state, action) {
      state.unreadNotifications = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, setUnreadNotifications } = uiSlice.actions;
export default uiSlice.reducer;
