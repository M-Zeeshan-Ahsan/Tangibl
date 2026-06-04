import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/store/apiServices/api";

// Define the payload type based on user input
interface DesignLayer {
  layer_name: string;
  material: { type: string; roughness?: number; intensity?: number };
  color: {
    primary?: string;
    hex?: string;
    mode?: string;
    hue?: number;
    saturation?: number;
    lightness?: number;
    gradient?: any;
  };
  pattern: { style?: string; hasPattern?: boolean; textureUrl?: string | null; scale?: number; opacity?: number; intensity?: number };
  stitching?: { type: string }; // User input had "stitching", previous code used "stitch"
  stitch?: { type: string; color: string }; // Aligning with both potential usages
  logo: { url?: string; hasLogo?: boolean; textureUrl?: string | null };
  layer_data?: { type: string; details: any };
  outsole_midsole?: { outsole: string; midsole: string };
  progress?: number;
  layer_id?: string;
}

interface CreateDesignPayload {
  designId: number | null;
  design_image: string; // This will be the screenshot URL/Blob logic handled via FormData
  model_data: {
    meta: string;
    rotation?: number;
    position?: [number, number, number];
    scale?: number;
  };
  model_progress: number;
  status: string;
  layers: DesignLayer[];
}

interface DesignState {
  loading: boolean;
  error: string | null;
  currentDesign: any | null;
}

const initialState: DesignState = {
  loading: false,
  error: null,
  currentDesign: null,
};

// Async thunk to create design
// We accept FormData because the image file needs to be sent as multipart/form-data
export const createDesign = createAsyncThunk(
  "design/createDesign",
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post("/design/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create design"
      );
    }
  }
);

const designSlice = createSlice({
  name: "design",
  initialState,
  reducers: {
    resetDesignState: (state) => {
      state.loading = false;
      state.error = null;
      state.currentDesign = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDesign.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDesign.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDesign = action.payload;
      })
      .addCase(createDesign.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetDesignState } = designSlice.actions;
export default designSlice.reducer;
