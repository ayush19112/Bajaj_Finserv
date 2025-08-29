import express from "express";
import cors from "cors";
const app = express();
app.use(cors());
app.use(express.json());
const FULL_NAME_LOWER = (
  process.env.FULL_NAME_LOWER || "ayush_bhardwaj"
).trim();
const DOB_DDMMYYYY = (process.env.DOB_DDMMYYYY || "19112004").trim();
const EMAIL = (process.env.EMAIL || "bhardwajayush540@gmail.com").trim();
const ROLL_NUMBER = (process.env.ROLL_NUMBER || "22BIT0285").trim();

const USER_ID = `${FULL_NAME_LOWER}_${DOB_DDMMYYYY}`;

const isNumericString = (s) => /^-?\d+$/.test(s);
const isAlphabeticString = (s) => /^[A-Za-z]+$/.test(s);
const isEvenNumericString = (s) => {
  const abs = s.startsWith("-") ? s.slice(1) : s;
  const last = abs.slice(-1);
  return ["0", "2", "4", "6", "8"].includes(last);
};

app.post("/bfhl", (req, res) => {
  try {
    const body = req.body || {};
    const data = body.data;

    const responseBase = {
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
    };

    if (!Array.isArray(data)) {
      return res.status(200).json({
        is_success: false,
        ...responseBase,
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: "0",
        concat_string: "",
        message: 'Invalid input. Expected body like: { "data": ["a","1","$"] }',
      });
    }

    const odd_numbers = [];
    const even_numbers = [];
    const alphabets = [];
    const special_characters = [];
    const allAlphaChars = [];

    let sum = 0n; // BigInt for large ints

    for (const raw of data) {
      const item = String(raw);

      if (isNumericString(item)) {
        if (isEvenNumericString(item)) {
          even_numbers.push(item);
        } else {
          odd_numbers.push(item);
        }
        try {
          sum += BigInt(item);
        } catch {}
      } else if (isAlphabeticString(item)) {
        alphabets.push(item.toUpperCase());
        for (const ch of item) allAlphaChars.push(ch);
      } else {
        special_characters.push(item);
      }
    }

    const reversedChars = allAlphaChars.reverse();
    const concat_string = reversedChars
      .map((ch, idx) => (idx % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
      .join("");

    const result = {
      is_success: true,
      ...responseBase,
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: sum.toString(),
      concat_string,
    };

    return res.status(200).json(result);
  } catch (err) {
    return res.status(200).json({
      is_success: false,
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: "0",
      concat_string: "",
      error: "Unexpected error",
      details: String(err?.message || err),
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`BFHL API running on http://localhost:${PORT}`);
});
