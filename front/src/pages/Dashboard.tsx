import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  ListItem,
  Select,
  Text,
  UnorderedList,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useAuth } from "../life/context/AuthContext";
import Role from "../life/entities/Role";
import useInfiniteEntities from "../life/hooks/useInfiniteEntities";
import { CACHE_KEYS, ENDPOINTS } from "../life/services/constants";

const Dashboard = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const { data } = useInfiniteEntities<Role>({
    cacheKey: CACHE_KEYS.ROLES,
    endpoint: ENDPOINTS.ROLES,
  });

  const { user, logout, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    email: "",
    roles: [] as string[],
  });
  const [registerStatus, setRegisterStatus] = useState("");

  useEffect(() => {
    console.log("🔍 Rôles reçus :", data); // Debugging
    console.log("🔍 Données utilisateur reçues :", user);

    if (data && Array.isArray(data)) {
      setRoles(data); // ✅ Correction : Si data est directement un tableau de rôles
    } else if (data?.pages) {
      setRoles(data.pages.flatMap((page) => page.items)); // ✅ Gestion du format paginé
    } else {
      setRoles([]); // ✅ Sécurisation en cas de données vides
    }

    if (!user) {
      navigate("/login", { replace: true });
    }
  }, [data, user, navigate]);

  if (!user) return null;

  const handleRegister = async () => {
    if (newUser.roles.length === 0) {
      setRegisterStatus("❌ Sélectionnez au moins un rôle.");
      toast({
        title: "Aucun rôle sélectionné",
        description: "Veuillez choisir au moins un rôle.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      console.log("📤 Envoi des données d'inscription :", newUser);
      await register(
        newUser.username,
        newUser.password,
        newUser.email,
        newUser.roles
      );
      setRegisterStatus("✅ Utilisateur inscrit avec succès !");
      toast({
        title: "Utilisateur inscrit avec succès",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      setRegisterStatus("❌ Erreur lors de l'inscription.");
      toast({
        title: "Échec de l'inscription",
        description: "Vérifiez les informations saisies",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      console.error("❌ Erreur d'inscription :", error);
    }
  };

  return (
    <Box maxW="md" mx="auto" mt={10} p={6} borderWidth={1} borderRadius="lg">
      <Heading mb={4}>Bienvenue, {user.username}!</Heading>
      <VStack spacing={4} align="start">
        <Text>Email : {user.email}</Text>
        <Text>Rôles et Permissions :</Text>
        {user.roles && user.roles.length > 0 ? (
          <UnorderedList>
            {user.roles.map((role, index) => (
              <ListItem key={index}>
                <strong>{role.roleName}</strong>{" "}
                {role.rolePermissions && role.rolePermissions.length > 0 ? (
                  <UnorderedList>
                    {role.rolePermissions.map((permission, permIndex) => (
                      <ListItem key={permIndex}>
                        {permission.permissionName}
                      </ListItem>
                    ))}
                  </UnorderedList>
                ) : (
                  <Text style={{ marginLeft: "20px" }}>
                    Aucune permission attribuée
                  </Text>
                )}
              </ListItem>
            ))}
          </UnorderedList>
        ) : (
          <Text>Aucun rôle attribué</Text>
        )}

        <Button colorScheme="red" onClick={logout}>
          Se déconnecter
        </Button>

        {/* 🔹 Formulaire d'inscription */}
        <Heading size="md" mt={6}>
          Créer un utilisateur
        </Heading>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRegister();
          }}
        >
          {/* ✅ Encapsulation correcte */}
          <VStack spacing={4} align="start">
            <FormControl isRequired>
              <FormLabel>Nom d'utilisateur</FormLabel>
              <Input
                placeholder="Nom d'utilisateur"
                value={newUser.username}
                onChange={(e) =>
                  setNewUser({ ...newUser, username: e.target.value })
                }
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Mot de passe</FormLabel>
              <Input
                type="password"
                placeholder="Mot de passe"
                autoComplete="new-password" // ✅ Empêche l’auto-remplissage indésirable
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Rôles</FormLabel>
              <Select
                multiple
                width="100%"
                height="auto"
                minHeight="120px"
                overflow="auto"
                value={newUser.roles}
                onChange={(e) => {
                  const selectedRoles = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value
                  );
                  setNewUser((prevUser) => ({
                    ...prevUser,
                    roles: selectedRoles,
                  }));
                }}
              >
                {roles.map((role) => (
                  <option key={role.roleCode} value={role.roleCode}>
                    {role.roleName}
                  </option>
                ))}
              </Select>
            </FormControl>

            <Button colorScheme="blue" type="submit">
              {/* ✅ Utilisation de `type="submit"` */}
              S'inscrire
            </Button>
          </VStack>
        </form>

        {registerStatus && <Text>{registerStatus}</Text>}
      </VStack>
    </Box>
  );
};

export default Dashboard;
