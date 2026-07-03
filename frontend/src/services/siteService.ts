import { apiClient } from "./api";

export type CreateObjectPayload = {
  name: string;
  type: string;
  level_id: string;
  zone_id?: string | null;
  x: number;
  y: number;
  responsible_id?: string | null;
  comments?: string | null;
  tags?: string[];
};

export const siteService = {
  listSites: async () => (await apiClient.get("/sites")).data,

  getSiteHierarchy: async (siteId: string) =>
    (await apiClient.get(`/sites/${siteId}/hierarchy`)).data,

  getLevel: async (levelId: string) =>
    (await apiClient.get(`/sites/levels/${levelId}`)).data,

  getObjectsByLevel: async (
    levelId: string,
    tags: string[] = [],
    status: string | null = null
  ) => {
    let url = `/objects?level_id=${encodeURIComponent(levelId)}`;

    if (tags.length > 0) {
      url += `&tags=${encodeURIComponent(tags.join(","))}`;
    }

    if (status) {
      url += `&status=${encodeURIComponent(status)}`;
    }

    return (await apiClient.get(url)).data;
  },

  createObject: async (payload: CreateObjectPayload) =>
    (await apiClient.post("/objects", payload)).data,

  search: async (siteId: string, q: string) =>
    (
      await apiClient.get(
        `/search?site_id=${encodeURIComponent(siteId)}&q=${encodeURIComponent(q)}`
      )
    ).data,

  getDashboardAlerts: async (siteId: string) =>
    (
      await apiClient.get(
        `/dashboard/alerts?site_id=${encodeURIComponent(siteId)}`
      )
    ).data,

  uploadPlan: async (levelId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post(
      `/plans/levels/${levelId}/upload`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },
deleteObject: async (objectId: string) => {
  const response = await apiClient.delete(`/objects/${objectId}`);
  return response.data;
},
};