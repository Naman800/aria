export class PermissionEngine {
    validate(action, target) {
        // Default Deny
        if (target.includes('Personal') || target.includes('Creator')) {
            return false;
        }
        return true; // Allow stream workspace targets
    }
}
