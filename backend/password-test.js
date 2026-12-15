
import argon2 from "argon2";

async function main() {
    const password = "mypassword123";

    // 1. Generate password hash
    const hash = await argon2.hash(password, {
        type: argon2.argon2id
    });

    console.log("Generated hash:", hash);

    // 2. Verify original password
    const correctPassword = await argon2.verify(
        hash,
        password
    );

    console.log("Correct password:", correctPassword);

    // 3. Verify incorrect password
    const wrongPassword = await argon2.verify(
        hash,
        "wrongpassword"
    );

    console.log("Wrong password:", wrongPassword);

    // 4. Hash the same password again
    const secondHash = await argon2.hash(password, {
        type: argon2.argon2id
    });

    console.log("Second hash:", secondHash);

    // 5. Compare both hashes
    console.log("Hashes equal:", hash === secondHash);
}

main().catch(console.error);
