import {Router} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {protect} from '../middleware/auth.js';
const router=Router();
const domains=(process.env.COLLEGE_EMAIL_DOMAINS||'abes.ac.in,abesec.ac.in').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const safe=u=>({id:u._id,name:u.name,email:u.email,avatar:u.avatar,bio:u.bio,rating:u.rating,ratingCount:u.ratingCount});
const token=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:'7d'});
router.get('/domains',(_req,res)=>res.json({domains}));
router.post('/register',async(req,res)=>{
 try{
  const {name,email,password}=req.body; if(!name?.trim()||!email||!password)return res.status(400).json({message:'Name, college email and password are required.'});
  const normalized=email.trim().toLowerCase(),domain=normalized.split('@')[1];
  if(!domain||!domains.includes(domain))return res.status(403).json({message:`Use your college email (${domains.map(d=>'@'+d).join(' or ')}).`});
  if(password.length<8)return res.status(400).json({message:'Password must be at least 8 characters.'});
  if(await User.exists({email:normalized}))return res.status(409).json({message:'An account with this email already exists.'});
  const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12)});
  res.status(201).json({token:token(user._id),user:safe(user)});
 }catch(e){res.status(500).json({message:'Could not create account.',detail:process.env.NODE_ENV==='development'?e.message:undefined});}
});
router.post('/login',async(req,res)=>{
 const email=req.body.email?.trim().toLowerCase(),user=await User.findOne({email}).select('+password');
 if(!user||!await bcrypt.compare(req.body.password||'',user.password))return res.status(401).json({message:'Email or password is incorrect.'});
 res.json({token:token(user._id),user:safe(user)});
});
router.get('/me',protect,(req,res)=>res.json({user:safe(req.user)}));
router.patch('/me',protect,async(req,res)=>{const user=await User.findByIdAndUpdate(req.user._id,{name:req.body.name,bio:req.body.bio},{new:true,runValidators:true});res.json({user:safe(user)});});
export default router;