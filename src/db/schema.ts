import {
    integer,
    text,
    pgTable,
    varchar,
    pgEnum,
    timestamp,
} from 'drizzle-orm/pg-core';

const memberRoleEnum = pgEnum('member_role', ['admin', 'editor', 'viewer']);
const memberStatusEnum = pgEnum('member_status', [
    'active',
    'pending',
    'suspended',
]);

const userSchema = pgTable('users', {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    password: text().notNull(),
    username: varchar({ length: 255 }).unique().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

const tenantSchema = pgTable('tenants', {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    sku: varchar({ length: 255 }).unique().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

const tenantMemberSchema = pgTable('tenants_members', {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: integer('user_id')
        .references(() => userSchema.id, { onDelete: 'cascade' })
        .notNull(),
    tenantId: integer('tenant_id')
        .references(() => tenantSchema.id, { onDelete: 'cascade' })
        .notNull(),
    role: memberRoleEnum('role').notNull().default('viewer'),
    status: memberStatusEnum('status').notNull().default('pending'),
});

export {
    memberRoleEnum,
    memberStatusEnum,
    userSchema,
    tenantSchema,
    tenantMemberSchema,
};
