import axios from "axios";
import { apiEndpoints } from "./enums";

export const getAccessTokenFromDB = async () => {
  const response = await axios.get(`${apiEndpoints.getAccessToken}`);
  return response;
};
