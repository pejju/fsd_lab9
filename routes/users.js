import express from 'express';
import { upload } from '../utils/uploader.js';
import { createUser, listUsers, getUser, updateUser, deleteUser } from '../controllers/usersController.js';

const router = express.Router();

// Create
router.post('/', upload.single('profilePicture'), createUser);

// Read all
router.get('/', listUsers);

// Read one
router.get('/:id', getUser);

// Update (with optional new image)
router.put('/:id', upload.single('profilePicture'), updateUser);

// Delete
router.delete('/:id', deleteUser);

export default router;
