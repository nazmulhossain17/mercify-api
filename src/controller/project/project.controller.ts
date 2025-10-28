import { Request, Response } from "express";
import projectModel from "../../model/project/project.model";

export const createProject = async (req: Request, res: Response) => {
  try {
    const project = new projectModel(req.body);
    await project.save();
    res.status(201).json({ success: true, project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ✅ Get All Projects
export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await projectModel.find().sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get Single Project
export const getProjectById = async (req: Request, res: Response) => {
  try {
    const project = await projectModel.findById(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }
    res.json({ success: true, project });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update Project
export const updateProject = async (req: Request, res: Response) => {
  try {
    const project = await projectModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }
    res.json({ success: true, project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ✅ Delete Project
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await projectModel.findByIdAndDelete(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }
    res.json({ success: true, message: "Project deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
