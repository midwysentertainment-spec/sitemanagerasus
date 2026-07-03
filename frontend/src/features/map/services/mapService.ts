import { apiClient } from "../../../services/api";

export type MapObject = {
  id: string;
  level_id: string;
  zone_id?: string | null;
  name: string;
  type: string;
  status: string;
  x: number;
  y: number;
  comments?: string | null;
  qr_code_slug?: string;
  tags?: string[];
};

export type CreateMapObjectPayload = {
  level_id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  comments?: string;
  tags?: string[];
};

export const mapService = {
  getLevel: async (levelId: string) => {
    const res = await apiClient.get(`/sites/levels/${levelId}`);
    return res.data;
  },

  getObjects: async (levelId: string) => {
    const res = await apiClient.get(`/objects?level_id=${levelId}`);
    return res.data as MapObject[];
  },

  createObject: async (payload: CreateMapObjectPayload) => {
    const res = await apiClient.post("/objects", payload);
    return res.data as MapObject;
  },

  updateObject: async (objectId: string, payload: Partial<MapObject>) => {
    const res = await apiClient.patch(`/objects/${objectId}`, payload);
    return res.data as MapObject;
  },
};