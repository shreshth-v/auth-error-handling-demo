//register fn is excepted as parameter
// fn   ->  register

const asyncHandler = (fn) => {
  return async (req, res, next) => {
    try {
      // await register(req, res, next)
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

export default asyncHandler;
