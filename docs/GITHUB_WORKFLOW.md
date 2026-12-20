# ScaleCart: GitHub Workflow & Team Rules

Ye document dono developers ke liye hai. Roz ka kaam aur rules yahan likhe hain. Kaam shuru karne se pehle ek baar padh lo.

---

## 1. Team

| Developer | Role | Folder | Branch naam |
| :--- | :--- | :--- | :--- |
| Dev B | Backend Lead | `Backend/` | `feature/be-...` |
| Dev A | Frontend Lead | `Frontend/` | `feature/fe-...` |

Dono ek-dusre ke **reviewer** hain.

---

## 2. Branches

| Branch | Kaam |
| :--- | :--- |
| `main` | Final, stable code. Yahin se deploy hoga. |
| `develop` | Sab features yahan merge hote hain. |
| `feature/...` | Har naye kaam ke liye apni branch. |
| `fix/...` | Bug fix ke liye branch. |

```
feature/be-auth  --PR-->  develop  --(stable hone par)-->  main
feature/fe-login --PR-->  develop
```

### Branch naam examples
- `feature/be-auth`
- `feature/be-cart`
- `feature/fe-login-page`
- `feature/fe-product-list`
- `fix/cart-stock-bug`

Naam chhota, small letters me, aur `-` se jodo (space nahi).

---

## 3. Daily Routine

### Step 1: Subah (kaam shuru karne se pehle)
```powershell
git checkout develop
git pull origin develop
```
Dusre ka merge hua code aapke laptop pe aa jaata hai. **Ye step kabhi skip mat karo.**

### Step 2: Naya kaam, nayi branch
```powershell
git checkout -b feature/be-auth        # Backend
git checkout -b feature/fe-login       # Frontend
```

### Step 3: Din bhar kaam + chhote commits
Din me 3-5 baar commit karo, ek bada commit nahi.
```powershell
git status
git add .
git commit -m "feat(auth): add user model"
```

### Step 4: Shaam ko push
```powershell
git push origin feature/be-auth
```
Pehli baar push pe Git ek `--set-upstream` command dikhata hai, wahi copy-paste karo.

### Step 5: Pull Request (PR) kholo
1. GitHub repo kholo, **Compare & pull request** dabao.
2. Base: `develop`, Compare: apni branch.
3. Title aur description likho (kya banaya, kaise test kiya).
4. Right side **Reviewers** me dusre developer ko select karo.
5. **Create pull request**.
6. WhatsApp pe PR ka link bhej do.

### Step 6: Dusre ka PR review karo
1. **Files changed** tab kholo.
2. Code padho. Kuch galat lage to line pe comment karo.
3. Sab theek ho to **Review changes, Approve**.
4. **Merge pull request, Confirm merge**.

### Step 7: Merge ke baad (dono apne laptop pe)
```powershell
git checkout develop
git pull origin develop
git branch -d feature/be-auth
```

---

## 4. Ek Din ka Timeline

| Time | Kaam |
| :--- | :--- |
| Subah | `git checkout develop` + `git pull origin develop` |
| Subah | Nayi `feature/...` branch banao |
| Din | Code + chhote commits |
| Shaam | `git push` + Pull Request kholo |
| Shaam / agle din | Dusre ka PR review aur merge |
| Merge ke baad | `develop` pull, purani branch delete |

---

## 5. Commit Message Format (Conventional Commits)

Format: `type(scope): short message`

| Type | Kab use karein | Example |
| :--- | :--- | :--- |
| `feat` | Naya feature | `feat(cart): add stock validation` |
| `fix` | Bug fix | `fix(auth): handle expired refresh token` |
| `refactor` | Code saaf karna (behavior same) | `refactor(order): split service functions` |
| `docs` | Documentation | `docs: update API contract` |
| `test` | Tests | `test(auth): add login tests` |
| `chore` | Setup / config | `chore: add eslint config` |
| `style` | Formatting only | `style: format with prettier` |

**Acchi commit message:** chhoti, present tense, kaam batati ho.
**Buri commit message:** `update`, `changes`, `fix`, `asdf`.

---

## 6. Rules (Zaroor follow karo)

### Git rules
1. **`main` aur `develop` pe direct push nahi.** Hamesha branch + PR.
2. **Kaam shuru karne se pehle `git pull origin develop`.**
3. **Ek branch = ek kaam.** Auth ki branch me cart ka code mat daalo.
4. **Ek PR = ek feature.** Bada PR (50+ files) review karna mushkil hota hai.
5. **PR ke bina merge nahi**, aur **1 approval** zaroori.
6. **Apna PR khud approve mat karo.** Dusra developer review karega.
7. **Review 1 din ke andar** karo, warna dusra atak jaata hai.
8. **Merge ke baad branch delete** karo (GitHub pe aur laptop pe).
9. **`git push --force` kabhi mat karo** (shared branch pe to bilkul nahi).

### Security rules
10. **`.env` kabhi commit nahi.** Sirf `.env.example` jaayegi (khaali values ke saath).
11. **Password, API key, token, connection string** kabhi code ya chat/GitHub me mat daalo.
12. Galti se secret push ho gaya to **turant password/key badlo**. Git history me wo reh jaata hai, file delete karna kaafi nahi.
13. **`node_modules/`, `dist/`, `build/`** commit nahi hote (`.gitignore` me hain).
14. Secrets share karne hain to **WhatsApp pe private**, GitHub pe kabhi nahi.

### Code rules
15. **Backend dev sirf `Backend/`, Frontend dev sirf `Frontend/`** me kaam kare. Isse conflict nahi aata.
16. **Shared files** (`docs/`, `.github/`, root `README.md`, `.gitignore`) badalne se pehle dusre ko batao.
17. **Nayi package install** karo to `package.json` aur `package-lock.json` dono commit karo. Dusra `git pull` ke baad `npm install` chalaye.
18. **Console.log chhod ke commit mat karo.** Logging ke liye `logger` use karo.
19. **Validation (Zod)** har request pe lagao, aur **RBAC** (role check) backend pe hi hota hai.
20. **Push se pehle app chala ke dekho**, `npm run dev` error na de.

### Backend folder rules
| Folder | Kaam |
| :--- | :--- |
| `routes/` | URL + middleware attach karna |
| `controllers/` | Request lo, service call karo, response bhejo. **Koi business logic nahi.** |
| `services/` | Asli business logic |
| `models/` | Mongoose schema |
| `validators/` | Zod schemas |
| `middlewares/` | auth, rbac, rate limit, error handler |
| `config/` | env, db, redis, imagekit, gemini |
| `types/` | TypeScript types |
| `utils/` | helpers, `AppError` |
| `jobs/` | Background jobs (BullMQ) |

Flow: `route -> middleware -> controller -> service -> model -> DB`

### Frontend folder rules
| Folder | Kaam |
| :--- | :--- |
| `ui/` | Pages aur components |
| `hooks/` | `useCart`, `useAuth` jaise hooks |
| `state/` | Zustand/Redux store |
| `services/` | Backend API calls (axios) |
| `domain/` | Types, constants, business rules |

Flow: `UI -> Hook -> Service -> Backend API`

---

## 7. Pull Request Checklist

PR kholne se pehle khud check karo:

- [ ] Code chal raha hai (`npm run dev`)
- [ ] `.env` ya secret commit nahi hui
- [ ] `console.log` hata diye
- [ ] Sirf ek feature ka kaam hai
- [ ] Commit messages sahi format me hain
- [ ] Zod validation lagi hai (backend)
- [ ] Description me likha hai kya banaya aur kaise test kiya
- [ ] Reviewer assign kiya

### Reviewer ke liye checklist
- [ ] Code samajh aa raha hai
- [ ] Folder structure ke rules follow hue
- [ ] Koi secret ya hardcoded password nahi
- [ ] Error handling hai
- [ ] Naming clear hai
- [ ] Kuch galat lage to comment karo, gussa nahi, sudhaar ke liye

---

## 8. Merge Conflict Aaye to

Conflict tab aata hai jab dono ne **same file ki same line** badli ho.

```powershell
git checkout feature/be-auth
git merge develop
```
File me ye markers dikhenge:
```
<<<<<<< HEAD
aapka code
=======
dusre ka code
>>>>>>> develop
```
Dono me se sahi code rakho, markers (`<<<<`, `====`, `>>>>`) hata do, phir:
```powershell
git add .
git commit -m "fix: resolve merge conflict"
git push origin feature/be-auth
```
Samajh na aaye to dusre developer se call pe baith ke solve karo.

---

## 9. Useful Commands

| Command | Kya karta hai |
| :--- | :--- |
| `git status` | Kya badla hai dekho |
| `git branch` | Kaunsi branch pe ho dekho |
| `git log --oneline` | Commit history |
| `git diff` | Changes dekho |
| `git fetch origin` | GitHub se branch list update karo |
| `git checkout develop` | `develop` branch me jao |
| `git checkout -b feature/xyz` | Nayi branch banao aur usme jao |
| `git pull origin develop` | Latest code lao |
| `git stash` | Adhoora kaam side me rakho |
| `git stash pop` | Side me rakha kaam wapas lo |
| `git reset --soft HEAD~1` | Last commit undo karo (code safe rehta hai) |
| `git branch -d feature/xyz` | Local branch delete karo |

### Adhoora kaam chhod ke branch badalni ho
```powershell
git stash
git checkout develop
# ... kuch karo ...
git checkout feature/be-auth
git stash pop
```

---

## 10. Communication Rules

- Kaam shuru karne se pehle **WhatsApp pe batao** kaunsa module le rahe ho.
- Naya API banaya to **endpoint, request, response** ka format frontend dev ko bhejo.

  ```
  POST /api/auth/login
  Body: { email, password }
  Response: { success, data: { accessToken, user } }
  ```
- PR bana to **link bhej do**.
- Atak gaye ho to **30 minute se zyada struggle mat karo**, dusre se poochho.
- Roz shaam ko 2 line me batao: aaj kya hua, kal kya karenge.

---

## 11. Sprint Order

1. Sprint 1: Repo setup, config, Auth (BE + FE)
2. Sprint 2: Categories, Products, Variants, ImageKit
3. Sprint 3: Cart, Wishlist, Coupons
4. Sprint 4: Checkout, Orders, Inventory, Payments
5. Sprint 5: Reviews, Notifications, Admin dashboard
6. Sprint 6: AI features
7. Sprint 7: Testing, Sentry, deployment

---

## 12. One-Page Summary

```
Subah:    git checkout develop -> git pull origin develop
Kaam:     git checkout -b feature/be-xyz -> code -> chhote commits
Shaam:    git push origin feature/be-xyz -> PR kholo -> reviewer assign
Review:   Files changed dekho -> Approve -> Merge
Baad me:  git checkout develop -> git pull -> branch delete
```

**Yaad rakho:** `main` = final, `develop` = common table, `feature/...` = apni personal table.
