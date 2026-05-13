import {
  Checkbox,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Button,
  Spinner,
} from "@chakra-ui/react";
import { useRolesPermissions } from "../../hooks/useRolesPermissions";

const RolesPermissionsTable = () => {
  const {
    roles,
    permissions,
    rolePermissions,
    togglePermission,
    saveAllRolePermissions,
    loadingRoles,
    loadingPermissions,
  } = useRolesPermissions();

  if (loadingRoles || loadingPermissions) return <Spinner size="xl" />;

  return (
    <>
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>Rôle</Th>
            {permissions.map((perm) => (
              <Th key={perm.id}>{perm.permissionName}</Th>
            ))}
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {roles.map((role) => (
            <Tr key={role.id}>
              <Td>{role.roleName}</Td>
              {permissions.map((perm) => (
                <Td key={perm.id} textAlign="center">
                  <Checkbox
                    isChecked={
                      rolePermissions[role.id]?.includes(perm.id) || false
                    }
                    onChange={() => togglePermission(role.id, perm.id)}
                  />
                </Td>
              ))}
              <Td>
                <Button
                  colorScheme="blue"
                  size="sm"
                  onClick={() => saveAllRolePermissions()}
                >
                  Sauvegarder
                </Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </>
  );
};

export default RolesPermissionsTable;
