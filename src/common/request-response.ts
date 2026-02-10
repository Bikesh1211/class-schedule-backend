export const successResponse = (
  title: string,
  message: string,
  data: any,
  pagination?: any
) => ({
  title,
  message,
  data,
  ...(pagination && { pagination }),
});


export const errorResponse = (
  title: string,
  message: string,
  errors: { field: string; message: string }[]
) => ({
  title,
  message,
  errors,
});
