import { Image } from "@chakra-ui/react";
// import useRandomPhoto from "../hooks/useRandomPhoto";
import photoPerson from "../../../../assets/images/photoPerson.jpg";

interface Props {
  onClick: () => void;
}
const RandomPhoto = ({ onClick }: Props) => {
  // const photo = useRandomPhoto();
  return (
    <Image
      width="400px"
      height="200px"
      fit={"fill"}
      // src={photo.data?.urls.small}
      src={photoPerson}
      onClick={onClick}
      borderRadius="xl"
    />
  );
};

export default RandomPhoto;
