import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import Photo from "../entities/Photo";
import { baseUnsplash } from "../services/constants";

const apiCLient = new APIClient<Photo>("/photos/random", baseUnsplash);

const useRandomPhoto = () =>
  useQuery({
    queryKey: ["photo"],
    queryFn: () => apiCLient.getNoId(),
  });

export default useRandomPhoto;
