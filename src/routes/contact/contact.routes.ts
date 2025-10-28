import express from "express";
import { createContact, deleteContact, getAllContacts, getContactById, updateContact } from "../../controller/contact/contact.controller";


const router = express.Router();

// Base: /api/contacts
router.post("/", createContact);
router.get("/", getAllContacts);
router.get("/:id", getContactById);
router.put("/:id", updateContact);
router.delete("/:id", deleteContact);

export default router;