import mongoose from 'mongoose';
export default function validateObjectId(param = 'id') {
 return (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[param])) return res.status(400).json({ message: 'Invalid resource id.' });
  next();
 };
}
