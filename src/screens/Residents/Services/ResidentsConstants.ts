export const RESIDENTS_API_URLS = {
  GET_USERS: (
    societyId: number | string,
    page = 1,
    limit = 20,
  ) => `resident/users?societyId=${societyId}&page=${page}&limit=${limit}`,
  GET_FLAT_DETAIL: (
    flatId: number | string,
    societyId: number | string,
  ) => `residents-directory/flats/${flatId}?societyId=${societyId}`,
};
