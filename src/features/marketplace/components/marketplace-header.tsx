import { useEffect, useState, type FormEvent } from "react";
import {
  CaretDown,
  List,
  MagnifyingGlass,
  ShoppingCartSimpleIcon,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useCurrentSession, useLogout } from "@/features/auth/services";
import { marketplacePath } from "@/features/home/data";
import {
  categoryGroupBySlug,
  type MarketplaceCategoryGroup,
} from "@/features/marketplace/lib/categories";
import { useMarketplaceCategories } from "@/features/marketplace/services/categories";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { formatCartMoney } from "@/features/marketplace/lib/cart";
import { Logo } from "@/shared/components/brand/logo";
import { buttonVariants } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "cn";

const shopNav = [
  { label: "Deals", to: "/?sort=deals" },
  { label: "Best sellers", to: "/?sort=best-sellers" },
  { label: "New arrivals", to: "/?sort=new" },
  { label: "Brands", to: "/?sort=brands" },
  { label: "Track orders", to: "/track-orders" },
];

const WHATSAPP_SUPPORT_URL = "https://wa.me/2347065488563";

const navLinkClassName =
  "shrink-0 py-4 text-sm text-white/90 hover:text-primary";

const iconButtonClassName =
  "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-white outline-none hover:bg-white/10";

const headerActionClassName =
  "inline-flex cursor-pointer items-center gap-2 rounded-[10px] px-3 py-1.5 text-left text-white outline-none hover:bg-white/10";

export function MarketplaceHeader() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const category = params.get("category");
  const sort = params.get("sort");
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState(category ?? "all");
  const categoriesQuery = useMarketplaceCategories();
  const categoryGroups = categoriesQuery.data ?? [];

  useEffect(() => {
    setSearchCategory(category ?? "all");
  }, [category]);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(searchCategory === "all" ? "/" : marketplacePath(searchCategory));
  }

  function SearchField() {
    return (
      <form
        onSubmit={onSearch}
        className="relative min-w-0 flex-1 md:max-w-xl"
        role="search"
      >
        <div className="flex h-10 rounded-[10px] border border-border bg-white focus-within:border-navy/30">
          <div className="hidden h-full md:flex">
            <SearchCategorySelect
              value={searchCategory}
              groups={categoryGroups}
              onChange={setSearchCategory}
            />
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search supplies"
            className="min-w-0 flex-1 bg-transparent py-0 pr-11 pl-3 text-sm text-navy outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] bg-primary text-white hover:bg-primary/80"
        >
          <MagnifyingGlass className="size-4" weight="regular" />
        </button>
      </form>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy">
      <div className="relative mx-auto flex max-w-marketplace items-center justify-between px-4 py-3 md:hidden">
        <button
          type="button"
          className={iconButtonClassName}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X className="size-5" />
          ) : (
            <List className="size-5" weight="regular" />
          )}
        </button>
        <Logo
          variant="light"
          to="/"
          className="absolute left-1/2 -translate-x-1/2"
        />
        <div className="flex shrink-0 items-center">
          <AccountMenu compact />
          <CartButton compact />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchField />
      </div>
      <div className="mx-auto hidden max-w-marketplace items-center justify-between gap-4 px-4 py-5 md:flex md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-8">
          <Logo variant="light" to="/" />
          <SearchField />
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <AccountMenu />
          <CartButton />
        </div>
      </div>
      {menuOpen ? (
        <div className="border-t border-white/10 px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-marketplace flex-col gap-3 text-white">
            <p className="text-xs font-medium text-white/60">Categories</p>
            <Link
              to="/"
              className="text-sm font-medium"
              onClick={() => setMenuOpen(false)}
            >
              All supplies
            </Link>
            {categoryGroups.map((group) => (
              <div key={group.id} className="flex flex-col gap-2">
                <Link
                  to={marketplacePath(group.slug)}
                  className="text-sm font-medium"
                  onClick={() => setMenuOpen(false)}
                >
                  {group.name}
                </Link>
                {group.children.map((child) => (
                  <Link
                    key={child.id}
                    to={marketplacePath(child.slug)}
                    className="pl-3 text-sm font-medium text-white/80"
                    onClick={() => setMenuOpen(false)}
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            ))}
            {shopNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium underline-offset-2"
              onClick={() => setMenuOpen(false)}
            >
              Contact support
            </a>
          </div>
        </div>
      ) : null}
      <nav
        aria-label="Shop"
        className="hidden border-t border-white/15 md:block"
      >
        <div className="mx-auto flex max-w-marketplace items-center gap-6 px-4 py-1 md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-6 overflow-x-auto">
            <CategoriesMenu activeSlug={category} groups={categoryGroups} />
            {shopNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  navLinkClassName,
                  isShopNavActive(item.to, pathname, sort) && "font-medium",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <p className="hidden shrink-0 text-sm text-white/90 sm:block">
            Need help?{" "}
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline-offset-2 hover:underline"
            >
              Contact support
            </a>
          </p>
        </div>
      </nav>
    </header>
  );
}

function SearchCategorySelect({
  value,
  groups,
  onChange,
}: {
  value: string;
  groups: MarketplaceCategoryGroup[];
  onChange: (slug: string) => void;
}) {
  const label =
    value === "all"
      ? "All categories"
      : (categoryGroupBySlug(groups, value)?.name ?? "All categories");

  return (
    <Select
      modal={false}
      value={value}
      onValueChange={(next) => {
        if (next != null) onChange(next);
      }}
    >
      <SelectTrigger
        type="button"
        aria-label="Search category"
        size="sm"
        iconWeight="bold"
        iconClassName="size-3 text-navy"
        className="h-full w-[8rem] shrink-0 rounded-l-[9px] rounded-r-none border-0 border-r border-border bg-transparent px-2.5 shadow-none hover:bg-secondary focus-visible:border-border focus-visible:ring-0 data-[size=sm]:h-full dark:bg-transparent dark:hover:bg-secondary"
      >
        <SelectValue className="min-w-0 truncate text-navy font-medium">
          {label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="min-w-56 w-auto"
      >
        <SelectItem value="all">All categories</SelectItem>
        {groups.map((item) => (
          <SelectItem key={item.id} value={item.slug}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function isShopNavActive(to: string, pathname: string, sort: string | null) {
  if (to.startsWith("/?sort=")) {
    return sort === new URLSearchParams(to.split("?")[1]).get("sort");
  }
  return pathname === to;
}

function HeaderActionCopy({
  overline,
  label,
}: {
  overline: string;
  label: string;
}) {
  return (
    <span className="flex min-w-0 flex-col leading-tight">
      <span className="text-sm text-white/70">{overline}</span>
      <span className="text-sm font-medium">{label}</span>
    </span>
  );
}

function CartButton({ compact = false }: { compact?: boolean }) {
  const { itemCount, subtotal } = useMarketplaceCart();
  const totalLabel = formatCartMoney(subtotal);
  const cartLabel = itemCount > 0 ? `Cart (${itemCount})` : "Cart";
  const label =
    itemCount > 0 ? `${cartLabel}, ${totalLabel}` : `Cart, ${totalLabel}`;

  return (
    <Link
      to="/cart"
      className={compact ? iconButtonClassName : headerActionClassName}
      aria-label={label}
    >
      <ShoppingCartSimpleIcon
        className={compact ? "size-5" : "size-7"}
        weight="regular"
      />
      {compact ? null : (
        <HeaderActionCopy overline={cartLabel} label={totalLabel} />
      )}
    </Link>
  );
}

function AccountMenu({ compact = false }: { compact?: boolean }) {
  const session = useCurrentSession();
  const logout = useLogout();
  const user = session.data?.user;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={compact ? iconButtonClassName : headerActionClassName}
        aria-label={compact ? "Account" : undefined}
      >
        <UserCircle
          className={compact ? "size-5" : "size-7"}
          weight="regular"
        />
        {compact ? null : (
          <HeaderActionCopy
            overline={user ? "Hello," : "Sign in"}
            label={user ? `${user.firstName} ${user.lastName}` : "Account"}
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-54 mt-4.5 rounded-t-none"
      >
        <DropdownMenuItem render={<Link to="/account" />}>
          Account
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/orders" />}>
          Orders
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/browsing-history" />}>
          Browsing History
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/favorites" />}>
          Favourites
        </DropdownMenuItem>
        <DropdownMenuSeparator className="mx-2 my-1.5 bg-muted" />
        <div className="flex flex-col gap-2 px-1.5 pt-0.5 pb-1">
          {user ? (
            <button
              type="button"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 w-full justify-center rounded-[10px] px-3 py-0",
              )}
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              Log out
            </button>
          ) : (
            <>
              <DropdownMenuItem
                render={<Link to="/login" />}
                className={cn(
                  buttonVariants(),
                  "h-9 w-full justify-center rounded-[10px] px-3 py-0 text-white focus:bg-primary/80 focus:text-white",
                )}
              >
                Login
              </DropdownMenuItem>
              <p className="text-center text-xs leading-5 text-muted-foreground">
                New customer?{" "}
                <Link
                  to="/signup"
                  className="font-medium text-navy hover:text-primary"
                >
                  Sign up
                </Link>
              </p>
            </>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CategoriesMenu({
  activeSlug,
  groups,
}: {
  activeSlug: string | null;
  groups: MarketplaceCategoryGroup[];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          navLinkClassName,
          "inline-flex cursor-pointer items-center gap-1 outline-none",
          activeSlug && "font-medium",
        )}
      >
        Categories
        <CaretDown className="size-3.5 mt-0.5" weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-56">
        <DropdownMenuItem render={<Link to="/" />}>
          All supplies
        </DropdownMenuItem>
        {groups.map((group) =>
          group.children.length === 0 ? (
            <DropdownMenuItem
              key={group.id}
              render={<Link to={marketplacePath(group.slug)} />}
            >
              {group.name}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuSub key={group.id}>
              <DropdownMenuSubTrigger>{group.name}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-52">
                {group.children.map((child) => (
                  <DropdownMenuItem
                    key={child.id}
                    render={<Link to={marketplacePath(child.slug)} />}
                  >
                    {child.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}