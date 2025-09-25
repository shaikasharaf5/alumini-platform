import express from 'express';
import { uploadResource } from '../middleware/upload.js';
import Resource from '../models/Resource.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all resources
router.get('/', async (req, res) => {
  try {
    const { category, type, search } = req.query;
    let filter = { isPublic: true };
    
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const resources = await Resource.find(filter)
      .populate('uploadedBy', 'name avatar')
      .sort({ createdAt: -1 });
    
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload resource
router.post('/', auth, uploadResource, async (req, res) => {
  try {
    const { title, description, category, type, tags } = req.body;
    
    const resource = new Resource({
      title,
      description,
      category: category || 'other',
      type,
      tags: tags ? tags.split(',') : [],
      fileUrl: `/uploads/resources/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadedBy: req.user.id
    });
    
    await resource.save();
    await resource.populate('uploadedBy', 'name avatar');
    
    res.status(201).json(resource);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Download resource
router.post('/:id/download', async (req, res) => {
  try {
    await Resource.findByIdAndUpdate(req.params.id, { 
      $inc: { downloadCount: 1 } 
    });
    res.json({ message: 'Download recorded' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete resource
router.delete('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    
    if (resource.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;