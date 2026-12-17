/**
 * Service layer entry point.
 * Swap imports from './mock/*' to './api/*' when connecting a real backend.
 */
export { authService } from './mock/authService';
export { matchService, matchesCreatedThisMonth } from './mock/matchService';
export { playerService } from './mock/playerService';
export { teamService } from './mock/teamService';
export { stadiumService } from './mock/stadiumService';
export { bookingService, isSlotBlocked, isSlotPast, isSlotTaken } from './mock/bookingService';
export { subscriptionService } from './mock/subscriptionService';
export { socialService } from './mock/socialService';
export { adminService } from './mock/adminService';
