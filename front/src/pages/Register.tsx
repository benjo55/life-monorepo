import { useState } from "react";
import { useAuth } from "../context/AuthContext";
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
  Select,
} from "@chakra-ui/react";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState(""); // ✅ Ajout de l'email
  const [roles, setRoles] = useState<string[]>([]); // ✅ Rôles en tableau

  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const newUser = { username, password, email, roles }; // ✅ Rôles sous forme de tableau

    console.log("🔍 Données envoyées :", newUser);

    try {
      await register(
        newUser.username,
        newUser.password,
        newUser.email,
        newUser.roles
      ); // ✅ Envoi d'un tableau
      toast({
        title: "✅ Inscription réussie !",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "❌ Échec de l'inscription",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      console.error("Erreur d'inscription :", error);
    }
  };

  return (
    <Box maxW="md" mx="auto" mt={10} p={6} borderWidth={1} borderRadius="lg">
      <Heading mb={4} textAlign="center">
        Inscription
      </Heading>
      <form onSubmit={handleRegister}>
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Nom d'utilisateur</FormLabel>
            <Input
              type="text"
              placeholder="Nom d'utilisateur"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Email</FormLabel> {/* ✅ Champ Email ajouté */}
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Mot de passe</FormLabel>
            <Input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password" // ✅ "new-password" pour l'inscription
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Rôles</FormLabel>
            <Select
              multiple
              value={roles}
              onChange={(e) => {
                const selectedRoles = Array.from(
                  e.target.selectedOptions,
                  (option) => option.value
                );
                setRoles(selectedRoles);
              }}
            >
              <option value="User">Utilisateur</option>
              <option value="Admin">Administrateur</option>
              <option value="Manager">Manager</option>
            </Select>
          </FormControl>

          <Button colorScheme="blue" type="submit" width="full">
            S'inscrire
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default Register;
