'use server'
import { sql } from '@/lib/db'; // Aapki existing lib file se import

export async function submitFeedback(formData: { name: string; email: string; message: string }) {
  try {
    await sql`
      INSERT INTO contacts (name, email, message)
      VALUES (${formData.name}, ${formData.email}, ${formData.message})
    `;
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, message: "Server error, please try again." };
  }
}