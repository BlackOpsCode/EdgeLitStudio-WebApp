from pathlib import Path
import shutil
import tempfile
from PIL import Image

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"}


def convert_assets_to_webp(assets_dir: Path, prefix: str = "model", quality: int = 85) -> None:
    if not assets_dir.exists() or not assets_dir.is_dir():
        raise FileNotFoundError(f"Folderul '{assets_dir}' nu a fost găsit.")

    # Sortăm alfabetic fișierele imagine pentru o numerotare predictibilă
    images = sorted(
        [
            p for p in assets_dir.iterdir()
            if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
        ],
        key=lambda p: p.name.lower(),
    )

    if not images:
        print("Nu s-au găsit imagini în folderul 'assets'.")
        return

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        converted_files: list[Path] = []

        for idx, src_path in enumerate(images, start=1):
            out_name = f"{prefix}_{idx}.webp"
            temp_out_path = tmp_path / out_name

            with Image.open(src_path) as img:
                # Păstrăm transparența dacă există (RGBA/LA), altfel convertim în RGB
                if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
                    img = img.convert("RGBA")
                else:
                    img = img.convert("RGB")

                img.save(temp_out_path, format="WEBP", quality=quality, method=6)

            converted_files.append(temp_out_path)
            print(f"[OK] {src_path.name} -> {out_name}")

        # Ștergem vechile imagini din assets și mutăm noile fișiere .webp
        for old_img in images:
            old_img.unlink()

        for temp_file in converted_files:
            shutil.move(str(temp_file), str(assets_dir / temp_file.name))

    print(f"\nGata! S-au procesat {len(converted_files)} imagini în '{assets_dir}'.")


if __name__ == "__main__":
    project_root = Path(__file__).resolve().parent
    convert_assets_to_webp(project_root / "assets", prefix="model", quality=85)