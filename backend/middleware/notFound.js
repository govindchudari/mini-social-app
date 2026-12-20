const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "API not exists"
  });
};

export default notFound;
