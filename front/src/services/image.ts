import useRandomPhoto from "../hooks/useRandomPhoto";

const getImage = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const photo = useRandomPhoto();

  if (photo.data) return photo.data?.urls.thumb;

  return "https://images.unsplash.com/photo-1719798576811-2e1a61579a83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w1OTg3NDJ8MHwxfHJhbmRvbXx8fHx8fHx8fDE3MjMwMTcxMDh8&ixlib=rb-4.0.3&q=80&w=200";
};

export default getImage;
