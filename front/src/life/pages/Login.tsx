import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Input,
  VStack,
  Heading,
  useToast,
  FormControl,
  FormLabel,
} from "@chakra-ui/react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // ✅ Empêche le rechargement de la page

    try {
      await login(username, password);
      toast({
        title: "Connexion réussie",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Échec de la connexion",
        description: "Identifiants invalides",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box maxW="md" mx="auto" mt={10} p={6} borderWidth={1} borderRadius="lg">
      <Heading mb={4}>Connexion</Heading>
      <form onSubmit={handleLogin}>
        {" "}
        {/* ✅ Ajout du form */}
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Nom d'utilisateur</FormLabel>
            <Input
              placeholder="Nom d'utilisateur"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Mot de passe</FormLabel>
            <Input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password" // ✅ Ajouté pour éviter l'erreur DOM
            />
          </FormControl>
          <Button colorScheme="blue" type="submit">
            Se connecter
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default Login;
