export const GUARDS_API_URLS = {
  LIST: 'guards',
  DETAIL: (id: number | string) => `guards/${id}`,
  UPDATE_GUARD: (id: number | string) => `guards/${id}`,
  SOCIETY_GATES: (societyId: number | string) => `society-gates/${societyId}`,
  CREATE_GUARD: 'guards',
};
