import {Router} from 'express';
import multer from 'multer';
import {v2 as cloudinary} from 'cloudinary';
import {protect} from '../middleware/auth.js';
const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024},fileFilter:(_req,file,cb)=>cb(null,['image/jpeg','image/png','image/webp'].includes(file.mimetype))});
router.post('/',protect,upload.array('images',5),async(req,res)=>{
 try{
  if(!process.env.CLOUDINARY_CLOUD_NAME||!process.env.CLOUDINARY_API_KEY||!process.env.CLOUDINARY_API_SECRET)return res.status(503).json({message:'Image uploads are not configured yet. Add the Cloudinary environment variables.'});
  cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET});
  if(!req.files?.length)return res.status(400).json({message:'Choose at least one image.'});
  const urls=await Promise.all(req.files.map(file=>new Promise((resolve,reject)=>{
   const stream=cloudinary.uploader.upload_stream({folder:'campuskart/listings',resource_type:'image',allowed_formats:['jpg','jpeg','png','webp']},(err,result)=>err?reject(err):resolve(result.secure_url));
   stream.end(file.buffer);
  })));
  res.status(201).json({images:urls});
 }catch(err){res.status(502).json({message:'Image upload failed. Please try again.'});}
});
export default router;