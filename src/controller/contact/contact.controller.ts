import { Request, Response } from "express";
import Contact from "../../model/contact/contact.model";

// ✅ Create a new contact
export const createContact = async (req: Request, res: Response) => {
  try {
    const { subject, priorityLevel, message } = req.body;

    if (!subject || !priorityLevel || !message) {
      return res.status(400).json({ error: "All required fields must be provided" });
    }

    const contact = new Contact({
      subject,
      priorityLevel,
      message,
    });

    const savedContact = await contact.save();
    res.status(201).json({ message: "Contact created successfully", contact: savedContact });
  } catch (error) {
    console.error("Error creating contact:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ✅ Get all contacts
export const getAllContacts = async (req: Request, res: Response) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).exec();
    res.status(200).json({ contacts });
  } catch (error) {
    console.error("Error fetching contacts:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ✅ Get single contact by ID
export const getContactById = async (req: Request, res: Response) => {
  try {
    const contact = await Contact.findById(req.params.id).exec();

    if (!contact) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({ contact });
  } catch (error) {
    console.error("Error fetching contact:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ✅ Update contact
export const updateContact = async (req: Request, res: Response) => {
  try {
    const { subject, priorityLevel, message, attachment } = req.body;

    const updatedContact = await Contact.findByIdAndUpdate(
      req.params.id,
      { subject, priorityLevel, message, attachment },
      { new: true, runValidators: true }
    );

    if (!updatedContact) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({ message: "Contact updated successfully", contact: updatedContact });
  } catch (error) {
    console.error("Error updating contact:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ✅ Delete contact
export const deleteContact = async (req: Request, res: Response) => {
  try {
    const deletedContact = await Contact.findByIdAndDelete(req.params.id);

    if (!deletedContact) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({ message: "Contact deleted successfully" });
  } catch (error) {
    console.error("Error deleting contact:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
