import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "App_Brewery",
  password: "Blue_Sky771",
  port: 5432,
});

db.connect();

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

async function visitedCountries() {
  const data = await db.query("SELECT country_code FROM visited_countries");
  const countries = data.rows.map((row) => row.country_code);
  return countries;
}

app.get("/", async (req, res) => {
  const countries = await visitedCountries();
  res.render("index.ejs", { countries, total: countries.length });
});

app.post("/add", async (req, res) => {
  const input = req.body.country;

  try {
    const data = await db.query(
      "SELECT country_code FROM countries WHERE country_name = $1",
      [input]
    );

    const countryCode = data.rows.map((row) => row.country_code);

    if (data.rowCount === 0) {
      const countries = await visitedCountries();
      res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        error: "Country not found.",
      });
    } else {
      await db.query(
        "INSERT INTO visited_countries (country_code) VALUES ($1)",
        [countryCode[0]]
      );
      if (data.rowCount === 0) {
        const countries = await visitedCountries();

        res.render("index.ejs", {
          countries: countries,
          total: countries.length,
          error: "Country not found.",
        });
      } else {
        res.redirect("/");
      }
    }
  } catch (err) {
    const countries = await visitedCountries();
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      error: "Country already exists. Try Again",
    });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
