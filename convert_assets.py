from pathlib import Path
import re
import shutil
import tempfile
from PIL import Image

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"}


def get_next_index(target_dir: Path, prefix: str = "model") -> int:
    """Găsește cel mai mare index existent pentru fișierele <prefix>_<numar>.webp și returnează următorul."""
    pattern = re.compile(rf"^{re.escape(prefix)}_(\d+)\.webp$", re.IGNORECASE)
    max_idx = 0

    for p in target_dir.iterdir():
        if p.is_file():
            match = pattern.match(p.name)
            if match:
                idx = int(match.group(1))
                if idx > max_idx:
                    max_idx = idx

    return max_idx + 1


def is_already_numbered_webp(path: Path, prefix: str = "model") -> bool:
    """Verifică dacă fișierul este deja un .webp numerotat de forma <prefix>_<numar>.webp."""
    if path.suffix.lower() != ".webp":
        return False
    return re.match(rf"^{re.escape(prefix)}_\d+\.webp$", path.name, re.IGNORECASE) is not None


def convert_products_to_webp(
    products_dir: Path,
    prefix: str = "model",
    quality: int = 85,
    pad_width: int = 2,
) -> None:
    if not products_dir.exists() or not products_dir.is_dir():
        raise FileNotFoundError(f"Folderul '{products_dir}' nu a fost găsit.")

    next_idx = get_next_index(products_dir, prefix=prefix)

    # Luăm doar imaginile care NU sunt deja <prefix>_<numar>.webp
    new_images = sorted(
        [
            p for p in products_dir.iterdir()
            if p.is_file()
            and p.suffix.lower() in IMAGE_EXTENSIONS
            and not is_already_numbered_webp(p, prefix=prefix)
        ],
        key=lambda p: p.name.lower(),
    )

    if not new_images:
        print(f"Nu există poze noi de convertit în '{products_dir}' (următorul index: {next_idx}).")
        return

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        converted_files: list[Path] = []
        current_idx = next_idx

        for src_path in new_images:
            num_str = f"{current_idx:0{pad_width}d}" if pad_width > 0 else str(current_idx)
            out_name = f"{prefix}_{num_str}.webp"
            temp_out_path = tmp_path / out_name

            with Image.open(src_path) as img:
                if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
                    img = img.convert("RGBA")
                else:
                    img = img.convert("RGB")

                img.save(temp_out_path, format="WEBP", quality=quality, method=6)

            converted_files.append(temp_out_path)
            print(f"[OK] {src_path.name} -> {out_name}")
            current_idx += 1

        # Ștergem doar pozele sursă procesate (cele vechi model_xx.webp rămân intacte)
        for old_img in new_images:
            old_img.unlink()

        for temp_file in converted_files:
            shutil.move(str(temp_file), str(products_dir / temp_file.name))

    print(f"\nGata! S-au adăugat {len(converted_files)} imagini noi în '{products_dir}'.")


if __name__ == "__main__":
    project_root = Path(__file__).resolve().parent
    # pad_width=2 -> model_01.webp, model_02.webp... (pune pad_width=0 dacă vrei model_1.webp, model_2.webp)
    convert_products_to_webp(project_root / "products", prefix="model", quality=85, pad_width=2)