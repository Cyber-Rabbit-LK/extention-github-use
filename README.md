# GitHub Signup Value Picker

Chrome/Edge extension එක GitHub signup page එකේ `#email`, `#password`, සහ `#login`
fields click කළ විට අදාළ JSON list එකෙන් ඊළඟ value එක automatically field එකට දමයි.

## Values වෙනස් කිරීම

- `data/email.json`
- `data/password.json`
- `data/login.json`

සෑම file එකක්ම JSON string array එකක් විය යුතුය.

## Chrome/Edge වෙත load කිරීම

1. Chrome සඳහා `chrome://extensions` හෝ Edge සඳහා `edge://extensions` open කරන්න.
2. **Developer mode** on කරන්න.
3. **Load unpacked** click කර මෙම folder එක select කරන්න.
4. `https://github.com/signup` open හෝ refresh කරන්න.

Field එක නැවත click කරන හැම වාරයකම ඊළඟ value එක ලැබේ. **Done** click කළ විට මේ
session එකේ භාවිත කළ values permanent used-list එකට එකතු වන නිසා නැවත ලැබෙන්නේ නැත.
**Save** click කළ විට current email/password/username, email address එකේ නමින් `.txt` file එකකට download වේ.

JSON file එක වෙනස් කළ පසු අලුත් list එක මුල සිට භාවිත කිරීමට extension එක remove කර නැවත
load කරන්න, නැතිනම් extension details page එකෙන් **Clear data** කරන්න.
