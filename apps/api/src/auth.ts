import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Inject,
  UnauthorizedException,
} from "@nestjs/common";
import { Store } from "./store";
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(Store) private readonly store: Store) {}
  canActivate(context: ExecutionContext) {
    if (
      !this.store.session(
        context.switchToHttp().getRequest().cookies?.maxim_session,
      )
    )
      throw new UnauthorizedException("Please sign in again.");
    return true;
  }
}
