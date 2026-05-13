import { useEffect, useState } from "react";
import Permission from "../entities/Permission";
import Role from "../entities/Role";
import { baseLife, CACHE_KEYS, ENDPOINTS } from "../services/constants";
import useInfiniteEntities from "./useInfiniteEntities";
import useEntityBulkUpdate from "./useEntityBulkUpdate";

export const useRolesPermissions = () => {
  // 🔹 Récupération des rôles et permissions via useInfiniteEntities
  const { data: rolesData, isLoading: loadingRoles } =
    useInfiniteEntities<Role>({
      cacheKey: CACHE_KEYS.ROLES,
      endpoint: ENDPOINTS.ROLES,
    });
  const { data: permissionsData, isLoading: loadingPermissions } =
    useInfiniteEntities<Permission>({
      cacheKey: CACHE_KEYS.PERMISSIONS,
      endpoint: ENDPOINTS.PERMISSIONS,
    });

  // 🔹 Extraction des éléments paginés
  const roleItems = rolesData?.pages?.flatMap((page) => page.items) ?? [];
  const permissionItems =
    permissionsData?.pages?.flatMap((page) => page.items) ?? [];

  // 🔹 État local pour suivre les permissions sélectionnées pour chaque rôle
  const [rolePermissions, setRolePermissions] = useState<{
    [roleId: number]: number[];
  }>({});

  // 🔹 Initialisation des permissions après chargement des données
  useEffect(() => {
    console.log("🔍 Chargement des roles :", roleItems);
    console.log("🔍 Chargement des permissions :", permissionItems);
    if (
      !loadingRoles &&
      !loadingPermissions &&
      roleItems.length > 0 &&
      permissionItems.length > 0 &&
      Object.keys(rolePermissions).length === 0
    ) {
      console.log("🔍 Initialisation des permissions...");
      const mappedPermissions: { [roleId: number]: number[] } = {};

      roleItems.forEach((role) => {
        mappedPermissions[role.id] =
          role.rolePermissions
            ?.map((p) => p.permissionId)
            .filter((id): id is number => id !== undefined) || []; // ✅ Filtrer les valeurs `undefined`
      });

      setRolePermissions((prev) => {
        // 🔹 Éviter les mises à jour inutiles
        if (JSON.stringify(prev) !== JSON.stringify(mappedPermissions)) {
          console.log("🔍 Permissions initiales chargées :", mappedPermissions);
          return mappedPermissions;
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleItems, permissionItems, loadingRoles, loadingPermissions]);

  // 🔹 Fonction pour cocher/décocher une permission pour un rôle
  const togglePermission = (roleId: number, permissionId: number) => {
    setRolePermissions((prev) => {
      const updatedPermissions = prev[roleId] ? [...prev[roleId]] : [];

      if (updatedPermissions.includes(permissionId)) {
        return {
          ...prev,
          [roleId]: updatedPermissions.filter((id) => id !== permissionId),
        };
      } else {
        return { ...prev, [roleId]: [...updatedPermissions, permissionId] };
      }
    });
  };

  // 🔹 Fonction pour sauvegarder les permissions d’un rôle en base via API avec `useEntityBulkUpdate`
  const bulkUpdates = Object.entries(rolePermissions).map(
    ([roleId, permissionIds]) => ({
      endpoint: `roles/${roleId}/permissions`, // 🔥 Appelle l'API pour chaque rôle
      data: { permissions: permissionIds },
    }),
  );

  // ✅ Utilisation de `useEntityBulkUpdate` avec `bulkUpdates`
  const { mutate } = useEntityBulkUpdate(
    baseLife,
    bulkUpdates,
    CACHE_KEYS.ROLES,
    () => console.log("✅ Mise à jour des permissions réussie !"),
  );

  // 🔹 Fonction pour déclencher la mise à jour
  const saveAllRolePermissions = () => {
    console.log(
      "🔍 Données envoyées pour mise à jour des RolePermissions :",
      bulkUpdates,
    );
    mutate(); // 🔥 On ne passe plus `bulkUpdates` ici, il est déjà dans `useEntityBulkUpdate`
  };

  return {
    roles: roleItems,
    permissions: permissionItems,
    rolePermissions,
    togglePermission,
    saveAllRolePermissions,
    loadingRoles,
    loadingPermissions,
  };
};
