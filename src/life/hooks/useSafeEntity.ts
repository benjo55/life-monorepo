import useEntity, { PropsUseEntity } from "./useEntity";

/**
 * ✅ Hook qui encapsule useEntity et n'exécute la requête
 * que si shouldFetch === true.
 */
const useSafeEntity = <T>(shouldFetch: boolean, props: PropsUseEntity) => {
  return useEntity<T>({
    ...props,
    enabled: shouldFetch && (props.enabled ?? true),
  });
};

export default useSafeEntity;
