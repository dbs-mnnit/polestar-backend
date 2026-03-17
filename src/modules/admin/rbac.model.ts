/**
 * @swagger
 * components:
 *   schemas:
 *     Role:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         permissions:
 *           type: array
 *           items: { type: string }
 *         description:
 *           type: string
 *         isSystemRole:
 *           type: boolean
 *     Permission:
 *       type: object
 *       required:
 *         - name
 *         - slug
 *         - group
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         description:
 *           type: string
 *         group:
 *           type: string
 */
import mongoose, { Schema, Document } from 'mongoose';

export interface IRole extends Document {
    name: string; // e.g., 'owner', 'staff-level-1'
    permissions: string[]; // Array of permission slugs
    description?: string;
    isSystemRole: boolean; // Protect built-in roles from deletion
}

const RoleSchema: Schema = new Schema(
    {
        name: { type: String, required: true, unique: true },
        permissions: [{ type: String }],
        description: { type: String },
        isSystemRole: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const Role = mongoose.model<IRole>('Role', RoleSchema);

export interface IPermissionDoc extends Document {
    name: string;
    slug: string; // e.g., 'create:campaign'
    description?: string;
    group: string; // e.g., 'campaigns', 'billing'
}

const PermissionSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        slug: { type: String, required: true, unique: true },
        description: { type: String },
        group: { type: String, required: true },
    },
    { timestamps: true }
);

export const PermissionModel = mongoose.model<IPermissionDoc>('Permission', PermissionSchema);
