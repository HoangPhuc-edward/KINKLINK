const sortStrings = (str1, str2) => {
  if (str1 < str2) {
    return [str1, str2];
  }
  return [str2, str1];
};
export { sortStrings };
